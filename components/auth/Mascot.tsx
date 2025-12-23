import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';

interface MascotProps {
    isFocusingEmail: boolean;
    isFocusingPassword: boolean;
    hasError?: boolean;
    isSuccess?: boolean;
}

export const Mascot: React.FC<MascotProps> = ({ isFocusingEmail, isFocusingPassword, hasError, isSuccess }) => {
    const controls = useAnimation();

    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (event: MouseEvent) => {
            // Calculate eye movement limited to a small range
            // Center of screen is roughly 0,0 offset
            const { innerWidth, innerHeight } = window;
            const x = (event.clientX - innerWidth / 2) / 25; // Dampening factor
            const y = (event.clientY - innerHeight / 2) / 25;

            // Limit movement range to keep eyes inside sockets
            const limit = 6;
            const clampedX = Math.min(Math.max(x, -limit), limit);
            const clampedY = Math.min(Math.max(y, -limit), limit);

            setMousePos({ x: clampedX, y: clampedY });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        if (isSuccess) {
            controls.start("success");
        } else if (hasError) {
            controls.start("confused");
        } else if (isFocusingPassword) {
            controls.start("hideEyes");
        } else {
            // Revert to neutral/look which basically just exposes the face
            // We only need to control the 'face' orientation if we want the head to turn too
            // For now, let's keep the head mostly static or simple look
            if (isFocusingEmail) {
                controls.start("look");
            } else {
                controls.start("neutral");
            }
        }
    }, [isFocusingEmail, isFocusingPassword, hasError, isSuccess, controls]);

    const variants = {
        neutral: { y: [0, -2, 0], rotate: 0, transition: { repeat: Infinity, duration: 2, ease: "easeInOut" } }, // Idle breathing
        look: { y: 5, rotate: 0 },
        hideEyes: { y: 15, rotate: 0 },
        confused: { y: 0, rotate: -5 },
        success: { y: -5, rotate: [0, -5, 5, 0], transition: { rotate: { repeat: 2, duration: 0.5 } } } // Happy bounce
    };

    const handVariants = {
        neutral: { y: 200 }, // Hands hidden below
        look: { y: 200 },
        hideEyes: { y: -45, x: 0 }, // Adjusted to properly cover eyes (hands drawn at ~150, eyes at ~85, diff ~65 but slight offset looks better)
        confused: { y: 200 },
        success: { y: -60, x: [-20, 20, -20], transition: { x: { repeat: Infinity, duration: 0.5 } } } // Hands up waving!
    };

    const eyeVariants = {
        neutral: { scaleY: 1, d: "M 0 0" }, // Normal eyes handled by circle
        confused: { scaleY: 0.8, y: -2 },
        success: { scaleY: 0.1, scaleX: 1.2, y: 0 } // Squinty happy eyes (hacky circle squash)
    };

    return (
        <div className="w-48 h-48 mx-auto relative overflow-hidden bg-primary-50 rounded-full border-4 border-white shadow-xl mb-6 transition-all duration-500">
            <svg viewBox="0 0 200 200" className="w-full h-full">

                {/* BODY / SHOULDERS */}
                <circle cx="100" cy="220" r="80" fill="#D97706" /> {/* Amber-600 */}
                <circle cx="100" cy="220" r="50" fill="#FCD34D" /> {/* Stomach */}

                {/* HEAD GROUP */}
                <motion.g animate={controls} variants={variants} transition={{ type: "spring", stiffness: 100 }}>
                    {/* EARS */}
                    <circle cx="40" cy="50" r="25" fill="#D97706" />
                    <circle cx="160" cy="50" r="25" fill="#D97706" />
                    <circle cx="40" cy="50" r="15" fill="#FCD34D" />
                    <circle cx="160" cy="50" r="15" fill="#FCD34D" />

                    {/* FACE SHAPE */}
                    <ellipse cx="100" cy="100" rx="70" ry="60" fill="#D97706" />

                    {/* SNOUT AREA */}
                    <ellipse cx="100" cy="115" rx="35" ry="25" fill="#FCD34D" />
                    <ellipse cx="100" cy="108" rx="15" ry="10" fill="#4B5563" /> {/* Nose */}

                    {/* MOUTH */}
                    <motion.path
                        d="M 100 118 Q 115 125 100 135 Q 85 125 100 118"
                        fill="#991B1B"
                        animate={
                            isSuccess ? { d: "M 85 115 Q 100 140 115 115 Z" } : // Happy open mouth
                                hasError ? { d: "M 100 120 Q 110 120 100 125 Q 90 120 100 120" } :
                                    { d: "M 100 118 Q 115 125 100 135 Q 85 125 100 118" }
                        }
                    />

                    {/* EYES CONTAINER */}
                    <g>
                        {/* Left Eye */}
                        <circle cx="70" cy="85" r="10" fill="white" />
                        <motion.circle
                            cx="70" cy="85" r="4" fill="black"
                            animate={
                                isSuccess ? { scaleY: 0.2, scaleX: 1.5 } : // Happy eyes
                                    isFocusingPassword ? { cx: 70, cy: 85 } : // Reset when hidden/typing
                                        hasError ? { cx: 70, cy: 85 } :
                                            { cx: 70 + mousePos.x, cy: 85 + mousePos.y }
                            }
                            variants={eyeVariants}
                        />

                        {/* Right Eye */}
                        <circle cx="130" cy="85" r="10" fill="white" />
                        <motion.circle
                            cx="130" cy="85" r="4" fill="black"
                            animate={
                                isSuccess ? { scaleY: 0.2, scaleX: 1.5 } : // Happy eyes
                                    isFocusingPassword ? { cx: 130, cy: 85 } :
                                        hasError ? { cx: 130, cy: 85 } :
                                            { cx: 130 + mousePos.x, cy: 85 + mousePos.y }
                            }
                            variants={eyeVariants}
                        />

                        {/* Confused Question Mark? Optional */}
                        {hasError && (
                            <motion.text x="140" y="60" fontSize="30" fill="#991B1B" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>?</motion.text>
                        )}
                    </g>
                </motion.g>

                {/* HANDS (Separate layer to go OVER eyes) */}
                <motion.g animate={controls} variants={handVariants} transition={{ type: "spring", stiffness: 120, damping: 15 }}>
                    {/* Combined Paws Shape for simpler covering */}
                    <path d="M 40,150 C 40,120 60,110 100,110 C 140,110 160,120 160,150 L 160,200 L 40,200 Z" fill="#B45309" stroke="#92400E" strokeWidth="0" opacity="0" />

                    {/* Left Paw */}
                    <g transform="translate(-10, 0)">
                        <ellipse cx="60" cy="140" rx="25" ry="30" fill="#B45309" stroke="#92400E" strokeWidth="2" transform="rotate(-20 60 140)" />
                        <path d="M 50,115 L 50,130" stroke="#78350F" strokeWidth="3" strokeLinecap="round" transform="rotate(-20 60 140)" />
                        <path d="M 60,112 L 60,127" stroke="#78350F" strokeWidth="3" strokeLinecap="round" transform="rotate(-20 60 140)" />
                        <path d="M 70,115 L 70,130" stroke="#78350F" strokeWidth="3" strokeLinecap="round" transform="rotate(-20 60 140)" />
                    </g>

                    {/* Right Paw */}
                    <g transform="translate(10, 0)">
                        <ellipse cx="140" cy="140" rx="25" ry="30" fill="#B45309" stroke="#92400E" strokeWidth="2" transform="rotate(20 140 140)" />
                        <path d="M 130,115 L 130,130" stroke="#78350F" strokeWidth="3" strokeLinecap="round" transform="rotate(20 140 140)" />
                        <path d="M 140,112 L 140,127" stroke="#78350F" strokeWidth="3" strokeLinecap="round" transform="rotate(20 140 140)" />
                        <path d="M 150,115 L 150,130" stroke="#78350F" strokeWidth="3" strokeLinecap="round" transform="rotate(20 140 140)" />
                    </g>
                </motion.g>

            </svg>
        </div>
    );
};
