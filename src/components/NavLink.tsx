import Link from "next/link";

interface NavLinkProps {
  handleHover: (event: any) => void;
  handleHoverOut: (event: any) => void;
  link: {
    text: string;
    href: string;
  };
  onClick: () => void;
  isActive?: boolean;
}

const NavLink = ({
  handleHover,
  handleHoverOut,
  link,
  onClick,
  isActive,
}: NavLinkProps) => {
  return (
    <div
      onMouseOver={handleHover}
      onMouseOut={handleHoverOut}
      onClick={onClick}
      className="relative cursor-pointer group"
    >
      {/* Active indicator dot */}
      {isActive && (
        <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_6px_#00ff99]" />
      )}
      <div className="animate absolute bottom-0 w-0 h-[2px] bg-accent" />
      <Link
        href={link.href}
        className={`text-sm transition-colors duration-200 ${
          isActive ? "text-accent" : "text-white/80 group-hover:text-white"
        }`}
      >
        {link.text}
      </Link>
    </div>
  );
};

export default NavLink;
