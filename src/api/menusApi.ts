import { IGetMenuParams, IMenus, ISingleMenu } from "@/types/api/menus.types";
import { fetchGET, SHARED_DATA_REVALIDATE } from "./fetch";

export const getMenus = async () => {
    return await fetchGET({ url: "menus", tag: "Menus", revalidate: SHARED_DATA_REVALIDATE }).then((data: IMenus) => data);
};

export const getMenu = async ({ menuId }: IGetMenuParams) => {
    return await fetchGET({
        url: `menus/${menuId}`,
        tag: "Menus",
        revalidate: SHARED_DATA_REVALIDATE,
    }).then((data: ISingleMenu) => data);
};
