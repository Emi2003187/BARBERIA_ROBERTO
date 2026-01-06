/// <reference types="vite/client" />

declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module '*.css' {
  const css: string;
  export default css;
}

declare module 'barbershop-main/src/components/layout/AppointmentDetailsModal/AppointmentDetailsModal' {
  import type { ComponentType } from 'react';

  const Component: ComponentType<{
    date: any;
    appointments: any;
    onStatusChange?: any;
    onClose: any;
    readOnly?: boolean;
  }>;

  export default Component;
}
