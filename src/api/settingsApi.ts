import { ISettings } from "@/types/api/settings.types";
import { fetchGET, SHARED_DATA_REVALIDATE } from "./fetch";

export const getSettings = async () => {
    return await fetchGET({ url: "settings", tag: "Settings", revalidate: SHARED_DATA_REVALIDATE }).then((data: ISettings) => data);
};
