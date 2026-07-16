import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: NextRequest) {
    try {
        const { fName, lName, email, phone, budget, timeline, desc } = await req.json();

        if (!process.env.RESEND_API_KEY) {
            return NextResponse.json(
                { message: "Server configuration error: RESEND_API_KEY missing in environment variables", success: false }, 
                { status: 500 }
            );
        }

        const resend = new Resend(process.env.RESEND_API_KEY);

        const { data, error } = await resend.emails.send({
            from: "Contact Form <onboarding@resend.dev>", // Resend's free tier allows sending from this domain to your verified email
            to: "sparshshandilya123@gmail.com",
            replyTo: email,
            subject: `New Inquiry from ${fName} ${lName}`,
            text: `Name: ${fName} ${lName}\nEmail: ${email}\nPhone: ${phone}\nBudget: ${budget}\nTimeline: ${timeline}\n\nMessage:\n${desc}`,
        });

        if (error) {
            return NextResponse.json({ message: error.message, success: false }, { status: 400 });
        }

        return NextResponse.json({ message: "Email sent successfully", success: true }, { status: 200 });
    } catch (err) {
        return NextResponse.json({ message: `Server Error: ${err}`, success: false }, { status: 500 });
    }
}
