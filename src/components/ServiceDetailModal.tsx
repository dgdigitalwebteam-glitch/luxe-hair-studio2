import { X } from 'lucide-react';
import { formatDuration, formatPriceCents } from '../lib/validation';
import type { StudioService } from '../types/studio';
import { StudioMedia } from './StudioMedia';

interface ServiceDetailModalProps {
  service: StudioService | null;
  onClose: () => void;
  onBookService: (serviceId: string) => void;
}

export function ServiceDetailModal({
  service,
  onClose,
  onBookService,
}: ServiceDetailModalProps) {
  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#211B1B]/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-detail-title"
    >
      <div
        className="bg-[#F8F4EE] border border-[#E8DCD0] max-w-2xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-5 aspect-[4/3] md:aspect-auto bg-[#E8DCD0]">
          <StudioMedia
            imageKey={service.imageKey}
            alt={service.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-white">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#70243C] font-medium">
                  {service.category}
                </p>
                <h2 id="service-detail-title" className="font-display text-3xl text-[#211B1B] mt-1">
                  {service.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close service details"
                className="p-2 border border-[#E8DCD0] text-[#211B1B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#6E645E] leading-relaxed">{service.description}</p>

            <div className="pt-3 border-t border-[#E8DCD0] space-y-2 text-xs text-[#6E645E]">
              <p>
                <span className="font-medium text-[#211B1B]">Session Duration:</span>{' '}
                <span className="tabular-nums">{formatDuration(service.durationMinutes)}</span>
              </p>
              <p>
                <span className="font-medium text-[#211B1B]">Starting Investment:</span>{' '}
                <span className="font-mono tabular-nums text-[#211B1B]">
                  {formatPriceCents(service.priceCents)}
                </span>
              </p>
              <p>
                <span className="font-medium text-[#211B1B]">Includes:</span> 15-minute diagnostic
                consultation, botanical wash ritual, and dry detailing.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const id = service.id;
              onClose();
              onBookService(id);
            }}
            className="w-full py-3 px-5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors"
          >
            Book This Service
          </button>
        </div>
      </div>
    </div>
  );
}
