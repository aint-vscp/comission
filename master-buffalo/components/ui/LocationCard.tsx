import { MapPin, Clock } from "lucide-react";
import type { Location } from "@/lib/constants";
import Button from "@/components/ui/Button";

interface LocationCardProps {
  location: Location;
}

export default function LocationCard({ location }: LocationCardProps) {
  return (
    <div
      className={`group overflow-hidden rounded-2xl bg-white shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${
        location.featured ? "md:col-span-2" : ""
      }`}
    >
      {/* Placeholder Image */}
      <div
        className={`relative overflow-hidden ${
          location.featured ? "h-48 md:h-56" : "h-40"
        }`}
      >
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-red to-brand-black transition-transform duration-500 group-hover:scale-105">
          <MapPin className="h-10 w-10 text-white/20" />
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 md:p-6">
        <h3 className="font-display text-lg font-bold text-brand-black md:text-xl">
          {location.name}
          {location.featured && (
            <span className="ml-2 inline-block rounded-full bg-brand-red px-2 py-0.5 text-xs font-medium text-white">
              Main
            </span>
          )}
        </h3>

        <div className="mt-3 space-y-2">
          <div className="flex items-start gap-2 text-sm text-brand-gray-medium">
            <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-red" />
            <span>{location.address}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-brand-gray-medium">
            <Clock className="h-4 w-4 flex-shrink-0 text-brand-red" />
            <span>{location.hours}</span>
          </div>
        </div>

        <div className="mt-4">
          <Button
            href={location.mapUrl}
            variant="outline"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full text-xs"
          >
            Get Directions
          </Button>
        </div>
      </div>
    </div>
  );
}
