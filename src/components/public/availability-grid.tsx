'use client';

import { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Loader2, Wifi, WifiOff, AlertCircle, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AvailabilityGridProps {
  slots: string[];
  selectedSlot: string | null;
  onSlotSelect: (slot: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  error?: string | null;
  isConnected?: boolean;
  timezone?: string;
  emptyMessage?: string;
  className?: string;
}

/**
 * Grid visual de slots horarios con:
 * - Estados: loading, empty, error, success
 * - Indicador de conexión en tiempo real
 * - Click para seleccionar slot
 * - Animaciones suaves
 */
export function AvailabilityGrid({
  slots,
  selectedSlot,
  onSlotSelect,
  isLoading = false,
  isError = false,
  error = null,
  isConnected = false,
  timezone = 'UTC',
  emptyMessage = 'No hay horarios disponibles para este día',
  className,
}: AvailabilityGridProps) {
  const handleSlotClick = useCallback(
    (slot: string) => {
      onSlotSelect(slot);
    },
    [onSlotSelect]
  );

  // Group slots by time period (morning, afternoon, evening)
  const groupedSlots = slots.reduce(
    (groups, slot) => {
      const hour = parseInt(slot.split(':')[0], 10);
      if (hour < 12) {
        groups.morning.push(slot);
      } else if (hour < 18) {
        groups.afternoon.push(slot);
      } else {
        groups.evening.push(slot);
      }
      return groups;
    },
    { morning: [] as string[], afternoon: [] as string[], evening: [] as string[] }
  );

  const formatSlotTime = (slot: string): string => {
    const [hours, minutes] = slot.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const getPeriodLabel = (period: string): string => {
    switch (period) {
      case 'morning':
        return 'Mañana';
      case 'afternoon':
        return 'Tarde';
      case 'evening':
        return 'Noche';
      default:
        return period;
    }
  };

  const renderSlotGroup = (period: string, periodSlots: string[]) => {
    if (periodSlots.length === 0) return null;

    return (
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Clock className="h-3.5 w-3.5" />
          {getPeriodLabel(period)}
          <Badge variant="secondary" className="text-xs">
            {periodSlots.length}
          </Badge>
        </h4>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
          <AnimatePresence mode="popLayout">
            {periodSlots.map((slot, index) => (
              <motion.button
                key={slot}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{
                  duration: 0.2,
                  delay: index * 0.02,
                  ease: 'easeOut',
                }}
                onClick={() => handleSlotClick(slot)}
                className={cn(
                  'relative px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  'border border-border hover:border-primary/50',
                  'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-1',
                  selectedSlot === slot
                    ? 'bg-primary text-primary-foreground border-primary shadow-md scale-[1.02]'
                    : 'bg-card hover:bg-accent hover:text-accent-foreground'
                )}
              >
                {formatSlotTime(slot)}
                {selectedSlot === slot && (
                  <motion.div
                    layoutId="selected-slot"
                    className="absolute inset-0 rounded-lg border-2 border-primary"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <Card className={cn('border-dashed', className)}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Cargando horarios disponibles...</p>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (isError) {
    return (
      <Card className={cn('border-destructive/50', className)}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-8 w-8 text-destructive mb-4" />
          <p className="text-destructive font-medium mb-2">Error al cargar horarios</p>
          <p className="text-muted-foreground text-sm text-center">
            {error || 'Por favor intenta de nuevo más tarde'}
          </p>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (slots.length === 0) {
    return (
      <Card className={cn('border-dashed', className)}>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Calendar className="h-8 w-8 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center">{emptyMessage}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Intenta seleccionar otro día
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Connection status indicator */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {slots.length} horario{slots.length !== 1 ? 's' : ''} disponible{slots.length !== 1 ? 's' : ''}
        </p>
        <div className="flex items-center gap-1.5">
          {isConnected ? (
            <>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Wifi className="h-3.5 w-3.5 text-green-500" />
              </motion.div>
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                En vivo
              </span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Sin conexión</span>
            </>
          )}
        </div>
      </div>

      {/* Slot groups */}
      <div className="space-y-6">
        {renderSlotGroup('morning', groupedSlots.morning)}
        {renderSlotGroup('afternoon', groupedSlots.afternoon)}
        {renderSlotGroup('evening', groupedSlots.evening)}
      </div>

      {/* Timezone info */}
      <p className="text-xs text-muted-foreground text-center">
        Horarios en zona: {timezone}
      </p>
    </div>
  );
}

// Skeleton loading component
export function AvailabilityGridSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 bg-muted animate-pulse rounded" />
        <div className="flex items-center gap-1.5">
          <div className="h-3.5 w-3.5 bg-muted animate-pulse rounded" />
          <div className="h-3 w-16 bg-muted animate-pulse rounded" />
        </div>
      </div>

      {/* Morning skeleton */}
      <div className="space-y-2">
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-10 bg-muted animate-pulse rounded-lg"
              style={{ animationDelay: `${i * 100}ms` }}
            />
          ))}
        </div>
      </div>

      {/* Afternoon skeleton */}
      <div className="space-y-2">
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-10 bg-muted animate-pulse rounded-lg"
              style={{ animationDelay: `${(i + 6) * 100}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
