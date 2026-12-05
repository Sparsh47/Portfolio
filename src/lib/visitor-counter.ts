import { createHash } from "node:crypto";
import { mkdir, readdir } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { GoogleAuth } from "google-auth-library";

export type VisitorStore = {
  read: () => Promise<number>;
  record: (visitor: string) => Promise<number>;
};

function visitorReceipt(visitor: string) {
  return createHash("sha256").update("portfolio-visits/v1/" + visitor.toLowerCase()).digest("hex");
}

// Each directory entry is one anonymous receipt. mkdir is atomic across local processes.
export function directoryVisitorStore(directory: string): VisitorStore {
  if (!isAbsolute(directory)) throw new Error("VISITOR_COUNTER_DIRECTORY must be absolute");
  async function read() {
    try {
      const entries = await readdir(directory, { withFileTypes: true });
      return entries.filter(entry => entry.isDirectory() && /^[0-9a-f]{64}$/.test(entry.name)).length;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return 0;
      throw error;
    }
  }
  return {
    read,
    async record(visitor) {
      const receipt = visitorReceipt(visitor);
      await mkdir(directory, { recursive: true, mode: 0o700 });
      try {
        await mkdir(join(directory, receipt), { mode: 0o700 });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      }
      return read();
    },
  };
}

const database = "projects/portfolio-website-copy/databases/(default)";
const counter = database + "/documents/portfolioMetrics/visitors";

function integer(value: unknown) {
  if (typeof value !== "string" || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new Error("Invalid Firestore visitor total");
  }
  return Number(value);
}

type FirestoreResponse = {
  found?: { name: string; fields?: { count?: { integerValue?: string } } };
  missing?: string;
  writeResults?: { transformResults?: { integerValue?: string }[] }[];
};
type FirestoreCall = (operation: string, body: object) => Promise<FirestoreResponse | FirestoreResponse[]>;

let auth: GoogleAuth | undefined;
const googleRequest: FirestoreCall = async (operation, body) => {
  if (!auth) {
    const account = process.env.VISITOR_FIRESTORE_SERVICE_ACCOUNT;
    auth = new GoogleAuth({
      scopes: ["https://www.googleapis.com/auth/datastore"],
      credentials: account ? JSON.parse(account) : undefined,
    });
  }
  const response = await auth.request<FirestoreResponse | FirestoreResponse[]>({
    url: "https://firestore.googleapis.com/v1/" + database + "/documents:" + operation,
    method: "POST", data: body, timeout: 6000, retry: false,
  });
  return response.data;
};

export function firestoreVisitorStore(call: FirestoreCall = googleRequest): VisitorStore {
  async function read() {
    const result = await call("batchGet", { documents: [counter] });
    const row = Array.isArray(result) && result.length === 1 ? result[0] : null;
    if (row?.missing === counter) return 0;
    if (row?.found?.name !== counter) throw new Error("Missing Firestore read result");
    return integer(row.found.fields?.count?.integerValue);
  }
  return {
    read,
    async record(visitor) {
      const marker = counter + "/receipts/" + visitorReceipt(visitor);
      try {
        // Firestore applies both writes or neither, including when the same request is retried.
        const result = await call("commit", { writes: [
          {
            update: { name: marker, fields: {} },
            currentDocument: { exists: false },
          },
          {
            update: { name: counter, fields: {} },
            updateMask: { fieldPaths: [] },
            updateTransforms: [{ fieldPath: "count", increment: { integerValue: "1" } }],
          },
        ] });
        if (Array.isArray(result)) throw new Error("Invalid Firestore commit result");
        return integer(result.writeResults?.[1]?.transformResults?.[0]?.integerValue);
      } catch (error) {
        const response = (error as { response?: { data?: { error?: { status?: string } } } }).response;
        if (response?.data?.error?.status === "ALREADY_EXISTS") return read();
        if (response?.data?.error?.status === "FAILED_PRECONDITION") {
          const lookup = await call("batchGet", { documents: [marker] });
          if (Array.isArray(lookup) && lookup[0]?.found?.name === marker) return read();
        }
        throw error;
      }
    },
  };
}

export function visitorStore(): VisitorStore {
  const directory = process.env.VISITOR_COUNTER_DIRECTORY;
  if (directory && (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.K_SERVICE)) {
    throw new Error("Serverless deployments require shared visitor storage");
  }
  return directory ? directoryVisitorStore(directory) : firestoreVisitorStore();
}
