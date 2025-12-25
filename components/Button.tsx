import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "text" | "ghost";
    icon?: string;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = "primary", className = "", icon, ...props }) => {
    const baseStyles = "flex items-center justify-center rounded-full font-bold transition-all active:scale-95";
    const variants = {
        primary: "bg-primary text-white shadow-lg shadow-primary/25 hover:bg-primary-hover hover:-translate-y-0.5",
        secondary: "border border-[#e6ded9] dark:border-[#3a2c24] bg-white dark:bg-surface-dark text-text-main-light dark:text-text-main-dark hover:bg-gray-50 dark:hover:bg-[#352820]",
        text: "text-text-main-light dark:text-text-main-dark hover:text-primary",
        ghost: "hover:bg-black/5 dark:hover:bg-white/5"
    };
    
    return (
        <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
            {icon && <span className="material-symbols-outlined mr-2">{icon}</span>}
            {children}
        </button>
    );
};