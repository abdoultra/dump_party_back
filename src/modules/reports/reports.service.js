import { ApiError } from "../../common/utils/api-error.js";
import { Activity } from "../activities/activity.model.js";
import { Invoice } from "../invoices/invoice.model.js";
import { Provider } from "../providers/provider.model.js";
import { Review } from "../reviews/review.model.js";
import { User } from "../users/user.model.js";
import { Report, REPORT_TARGET_TYPES } from "./report.model.js";

const targetModels = {
  [REPORT_TARGET_TYPES.ACTIVITY]: Activity,
  [REPORT_TARGET_TYPES.PROVIDER]: Provider,
  [REPORT_TARGET_TYPES.USER]: User,
  [REPORT_TARGET_TYPES.REVIEW]: Review,
  [REPORT_TARGET_TYPES.INVOICE]: Invoice,
};

export async function createReport(userId, input) {
  const TargetModel = targetModels[input.targetType];
  const exists = await TargetModel.exists({ _id: input.targetId });
  if (!exists) throw new ApiError(404, "Reported resource not found");

  return Report.create({
    ...input,
    reporter: userId,
  });
}

