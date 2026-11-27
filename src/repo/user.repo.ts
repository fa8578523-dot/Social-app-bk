import { Database } from "../../../lib/db/apestractClass.js";
import { User } from "../model/user.model.js";
import type { IUser } from "../userInterface/user.interface.js";


class UserRepository extends Database<IUser> {
    constructor() {
        super(User);
    }
}

export default new UserRepository();