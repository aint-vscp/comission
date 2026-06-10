interface MarqueeProps {
  children: React.ReactNode;
  direction?: "left" | "right";
  speed?: number;
  className?: string;
}

export default function Marquee({
  children,
  direction = "left",
  speed = 20,
  className = "",
}: MarqueeProps) {
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div
        className={
          direction === "left" ? "animate-marquee" : "animate-marquee-reverse"
        }
        style={
          { "--marquee-duration": `${speed}s` } as React.CSSProperties
        }
      >
        <span className="inline-block">{children}</span>
        <span className="inline-block">{children}</span>
      </div>
    </div>
  );
}
