import type { MenuCategory } from "@/lib/constants";

interface TieredMenuCardProps {
  category: MenuCategory;
}

export function TieredMenuCard({ category }: TieredMenuCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.03] transition-all duration-300 hover:border-brand-red/20">
      {/* Gradient placeholder image */}
      <div className="relative aspect-video overflow-hidden">
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-red via-brand-red-dark to-brand-black">
          <span className="font-display text-lg font-bold uppercase tracking-widest text-white/20">
            {category.name}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 md:p-6">
        <h3 className="font-display text-xl font-bold text-white md:text-2xl">
          {category.name}
        </h3>
        <p className="mt-1 text-sm text-white/40">{category.description}</p>

        {/* Tiered price list with dotted dividers */}
        <ul className="mt-5 space-y-3">
          {category.items.map((item) => (
            <li key={item.name} className="flex items-baseline gap-2">
              <span className="text-sm text-white/70 md:text-base">
                {item.name}
              </span>
              <span className="min-w-0 flex-1 border-b border-dotted border-white/10" />
              <span className="text-sm font-semibold text-brand-red md:text-base">
                &#8369;{item.price}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface ItemCardProps {
  name: string;
  price: number;
}

export function ItemCard({ name, price }: ItemCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.03] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-red/20">
      {/* Gradient placeholder image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-red-dark to-brand-black">
          <span className="font-display text-sm font-bold uppercase tracking-widest text-white/20">
            {name}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex items-center justify-between p-4">
        <span className="text-sm font-medium text-white md:text-base">
          {name}
        </span>
        <span className="text-sm font-semibold text-brand-red md:text-base">
          &#8369;{price}
        </span>
      </div>
    </div>
  );
}
