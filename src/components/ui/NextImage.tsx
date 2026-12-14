import { INextImageProps } from "@/types/props/ui.types";
import { isOwnPhoto, smallPhoto } from "@/lib/catalog/photos";
import Image from "next/image";

export default function NextImage({ ...props }: INextImageProps) {
    // The site's own product photos are ready WebP files: they go to the page as they are, at
    // their readable address, so image search indexes them. Cards and previews take the small one.
    if (isOwnPhoto(props.src)) {
        const { src, width } = props;
        return <Image {...props} unoptimized alt={props.alt || " "} src={Number(width) <= 250 ? smallPhoto(src) : src} />;
    }

    return (
        <Image
            {...props}
            quality={props.quality ? props.quality : 100}
            alt={props.alt ? props.alt : " "}
            src={props.src}
        />
    );
}
