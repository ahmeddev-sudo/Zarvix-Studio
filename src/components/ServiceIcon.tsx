import React from 'react';
import {
  Code,
  Compass,
  Cpu,
  CreditCard,
  Globe,
  Layers,
  Palette,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  TrendingUp,
} from 'lucide-react';

export const SERVICE_ICON_OPTIONS = [
  'Globe',
  'Layers',
  'ShoppingBag',
  'CreditCard',
  'Compass',
  'TrendingUp',
  'Cpu',
  'Code',
  'Palette',
  'Smartphone',
  'Rocket',
  'ShieldCheck',
] as const;

export const ServiceIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'h-5 w-5 text-[#009DFF]',
}) => {
  switch (name) {
    case 'Layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'CreditCard':
      return <CreditCard className={className} aria-hidden="true" />;
    case 'Compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'TrendingUp':
      return <TrendingUp className={className} aria-hidden="true" />;
    case 'Cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'Code':
      return <Code className={className} aria-hidden="true" />;
    case 'Palette':
      return <Palette className={className} aria-hidden="true" />;
    case 'Smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'Rocket':
      return <Rocket className={className} aria-hidden="true" />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'Globe':
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
};
