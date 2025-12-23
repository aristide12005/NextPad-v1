import React, { ReactNode } from 'react';

interface GlassCardProps {
    children: ReactNode;
    className?: string;
    intensity?: 'low' | 'medium' | 'high';
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', intensity = 'medium' }) => {
    const getIntensityClass = () => {
        switch (intensity) {
            case 'low': return 'bg-white/40 backdrop-blur-sm border-white/20';
            case 'medium': return 'bg-white/60 backdrop-blur-md border-white/40';
            case 'high': return 'bg-white/80 backdrop-blur-lg border-white/60';
            default: return 'bg-white/60 backdrop-blur-md border-white/40';
        }
    };

    return (
        <div className={`
      relative 
      rounded-2xl 
      border 
      shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] 
      ${getIntensityClass()}
      ${className}
    `}>
            {children}
        </div>
    );
};

export default GlassCard;
