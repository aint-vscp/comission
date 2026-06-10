interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  light?: boolean;
  className?: string;
}

export default function SectionHeading({
  title,
  subtitle,
  light = false,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`mb-12 text-center md:mb-16 ${className}`}>
      <h2
        className={`font-display text-3xl font-bold uppercase tracking-tight md:text-4xl lg:text-5xl ${
          light ? "text-white" : "text-brand-black"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3 text-base md:text-lg ${
            light ? "text-white/70" : "text-brand-gray-medium"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
