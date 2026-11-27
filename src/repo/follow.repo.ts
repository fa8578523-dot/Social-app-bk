import { Database } from "../../../lib/db/apestractClass.js";
import { Follow } from "../model/follow.model.js";
import type { IFollow } from "../userInterface/follow.interface.js";

class FollowRepository extends Database<IFollow> {
    constructor() {
        super(Follow);

    distinctIds(field: "follower" | "following", filter: Record<string, unknown>) {
        return Follow.distinct(field, filter).exec();
    }

    aggregate<R>(pipeline: Parameters<typeof Follow.aggregate>[0]) {
        return Follow.aggregate<R>(pipeline).exec();
    }
}

export default new FollowRepository();