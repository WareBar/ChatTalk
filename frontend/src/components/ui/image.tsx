import defaultAvatar from "@/assets/images/default-avatar.png"

interface ImageProps {
    src?: string | null;
    alt?: string;
    className?: string;
}

export const Image = ({ src, alt, className }: ImageProps) => {
    return (
        <img
            className={className}
            src={src || defaultAvatar}
            alt={alt}
            onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = defaultAvatar;
            }}
        />
    )
}