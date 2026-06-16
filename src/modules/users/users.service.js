import { ApiError } from "../../common/utils/api-error.js";
import { User } from "./user.model.js";

export async function updateCurrentUser(userId, input) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: input },
    { returnDocument: "after", runValidators: true },
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
}
