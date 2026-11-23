import React from 'react';
import type { Listing } from '@/shared/types';
import { Accordion } from '@/shared/ui';
import { COURIER_CHARGE_FLAT, COURIER_FREE_THRESHOLD } from '@/config/constants';
import { Leaf, Truck, Handshake } from 'lucide-react';

interface ProductAccordionsProps {
  listing: Listing;
}

export const ProductAccordions: React.FC<ProductAccordionsProps> = ({ listing }) => {
  const items = [
    {
      id: 'description',
      title: 'Description',
      content: (
        <p className="leading-relaxed">{listing.description || 'No description provided by the seller.'}</p>
      ),
    },
    ...(listing.measurements
      ? [{
          id: 'measurements',
          title: 'Measurements & Size Guide',
          content: (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                {listing.measurements.chest !== undefined && (
                  <div>
                    <span className="text-muted block">Chest</span>
                    <span className="text-ink font-medium">{listing.measurements.chest} {listing.measurements.unit}</span>
                  </div>
                )}
                {listing.measurements.waist !== undefined && (
                  <div>
                    <span className="text-muted block">Waist</span>
                    <span className="text-ink font-medium">{listing.measurements.waist} {listing.measurements.unit}</span>
                  </div>
                )}
                {listing.measurements.length !== undefined && (
                  <div>
                    <span className="text-muted block">Length</span>
                    <span className="text-ink font-medium">{listing.measurements.length} {listing.measurements.unit}</span>
                  </div>
                )}
                {listing.measurements.shoulder !== undefined && (
                  <div>
                    <span className="text-muted block">Shoulder</span>
                    <span className="text-ink font-medium">{listing.measurements.shoulder} {listing.measurements.unit}</span>
                  </div>
                )}
              </div>
              <p className="text-muted mt-2">All measurements in {listing.measurements.unit}. Measurements are approximate.</p>
            </div>
          ),
        }]
      : []),
    {
      id: 'fabric',
      title: 'Fabric & Care',
      content: (
        <div className="space-y-2">
          {listing.fabric && (
            <p><span className="font-medium text-ink">Fabric:</span> {listing.fabric}</p>
          )}
          <p>Pre-owned garments: dry clean or gentle machine wash recommended. Check care labels.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {listing.tags.map((tag) => (
              <span key={tag} className="px-2 py-0.5 bg-mist text-ink text-[11px] font-mono uppercase border border-line">
                {tag}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'impact',
      title: 'Sustainability Impact',
      content: (
        <div className="flex items-start gap-3">
          <Leaf className="w-4 h-4 text-ok mt-0.5 shrink-0" />
          <div className="space-y-1.5">
            <p>By choosing this pre-owned garment, you help save approximately <strong className="text-ink">~3,000 litres</strong> of water compared to buying new.</p>
            <p>Every re-homed piece reduces textile waste and keeps garments out of landfill.</p>
            <p className="font-medium text-ok">RE-thread: Bengaluru's circular fashion collective.</p>
          </div>
        </div>
      ),
    },
    {
      id: 'delivery',
      title: 'Delivery & Pickup',
      content: (
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Truck className="w-4 h-4 text-muted mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-ink mb-0.5">Courier — ₹{COURIER_CHARGE_FLAT} flat</p>
              <p>Free courier for orders above ₹{COURIER_FREE_THRESHOLD}. Delivered within 2-3 days across Bengaluru.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Handshake className="w-4 h-4 text-muted mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-ink mb-0.5">Meetup in {listing.locality} — Free</p>
              <p>Arrange a direct meetup with the seller in {listing.locality}. Coordinate via the order chat after purchase.</p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <Accordion
      items={items}
      type="multiple"
      defaultValue={['description']}
      data-testid="product-accordions"
    />
  );
};

