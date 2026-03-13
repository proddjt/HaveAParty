import { request } from ".";

export const getProfile = async () => {
    return request("me");
}

export const getSaved = async () => {
    return request("browse/featured-playlists")
}