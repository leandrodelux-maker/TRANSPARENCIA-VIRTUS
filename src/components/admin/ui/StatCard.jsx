import React from "react";
import { Card, CardContent } from "@/components/ui/card";

const colorStyles = {
  green: { icon: "text-green-600", bg: "bg-green-50" },
  blue: { icon: "text-blue-600", bg: "bg-blue-50" },
  orange: { icon: "text-orange-600", bg: "bg-orange-50" },
  red: { icon: "text-red-600", bg: "bg-red-50" },
  purple: { icon: "text-purple-600", bg: "bg-purple-50" },
  teal: { icon: "text-teal-600", bg: "bg-teal-50" },
};

export default function StatCard({ icon: Icon, title, value, subtitle, color = "green" }) {
  const styles = colorStyles[color] || colorStyles.green;
  return (
    <Card className="border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
              {title}
            </p>
            <p className="text-3xl font-bold text-gray-900 leading-none">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 mt-1.5 truncate">{subtitle}</p>}
          </div>
          <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${styles.bg} shrink-0`}>
            <Icon className={`h-5 w-5 ${styles.icon}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}