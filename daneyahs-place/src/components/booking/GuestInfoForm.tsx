/**
 * Guest Info Form Component
 * Collect contact details for booking
 */

'use client';

import { GuestInfo } from '@/types';
import { Input } from '@/components/ui';
import { User, Mail, Phone, MapPin } from 'lucide-react';

interface GuestInfoFormProps {
  value: GuestInfo;
  onChange: (guest: Partial<GuestInfo>) => void;
  errors?: Partial<Record<keyof GuestInfo, string>>;
}

export function GuestInfoForm({ value, onChange, errors }: GuestInfoFormProps) {
  return (
    <div className="w-full space-y-4">
      <h3 className="font-display font-semibold text-lg text-emerald mb-4">
        Contact Information
      </h3>
      
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 pointer-events-none" />
        <Input
          label="Full Name"
          placeholder="Juan Dela Cruz"
          value={value.fullName}
          onChange={(e) => onChange({ fullName: e.target.value })}
          error={errors?.fullName}
          className="pl-10"
        />
      </div>
      
      <div className="relative">
        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 pointer-events-none" />
        <Input
          label="Email Address"
          type="email"
          placeholder="juan@email.com"
          value={value.email}
          onChange={(e) => onChange({ email: e.target.value })}
          error={errors?.email}
          helperText="Booking confirmation will be sent here"
          className="pl-10"
        />
      </div>
      
      <div className="relative">
        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 pointer-events-none" />
        <Input
          label="Phone Number"
          type="tel"
          placeholder="09XX XXX XXXX"
          value={value.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          error={errors?.phone}
          className="pl-10"
        />
      </div>
      
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 pointer-events-none" />
        <Input
          label="Address (Optional)"
          placeholder="City, Province"
          value={value.address || ''}
          onChange={(e) => onChange({ address: e.target.value })}
          className="pl-10"
        />
      </div>
    </div>
  );
}
