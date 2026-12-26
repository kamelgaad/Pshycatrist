/**
 * Online before there is a domain: people can look round, but accounts, bookings and
 * payments are closed and search engines are told to stay away. Set PREVIEW=1 to turn it on.
 */
export const PREVIEW = process.env.PREVIEW === "1";
