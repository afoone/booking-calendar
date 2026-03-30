"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, CalendarPlus, UserPlus, CheckCircle, XCircle } from "lucide-react";

interface Activity {
  id: string;
  type: "booking_created" | "customer_created" | "booking_completed" | "booking_cancelled";
  message: string;
  time: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

const activityIcons = {
  booking_created: CalendarPlus,
  customer_created: UserPlus,
  booking_completed: CheckCircle,
  booking_cancelled: XCircle,
};

const activityColors = {
  booking_created: "text-primary bg-primary/10",
  customer_created: "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30",
  booking_completed: "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30",
  booking_cancelled: "text-rose-600 bg-rose-100 dark:bg-rose-900/30",
};

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          Actividad Reciente
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No hay actividad reciente
          </div>
        ) : (
          <div className="space-y-4 max-h-80 overflow-y-auto custom-scrollbar">
            {activities.map((activity) => {
              const Icon = activityIcons[activity.type];
              return (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${activityColors[activity.type]}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{activity.message}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
