import React from "react";

export default function PageHeader({ title, description, children }) {
  return (
    <div className="mb-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden">
      <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-400 to-teal-500" aria-hidden="true" />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pl-2">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
          {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
        </div>
        {children && <div className="flex items-center gap-2 flex-wrap">{children}</div>}
      </div>
    </div>
  );
}