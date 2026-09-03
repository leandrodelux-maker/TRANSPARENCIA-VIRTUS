import React from "react";

export default function FormSection({ title, description, children, className = "" }) {
  return (
    <div className="space-y-3">
      <div className="border-l-2 border-green-500 pl-3">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${className}`}>
        {children}
      </div>
    </div>
  );
}