import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  archiveBlogPost,
  createBlogPost,
  getPublicBlogPost,
  listAdminBlogPosts,
  listPublicBlogPosts,
  updateBlogPost,
} from "./blog.service.js";

export const listPublic = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listPublicBlogPosts(request.validated.query),
  });
});

export const getPublic = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      post: await getPublicBlogPost(request.validated.params.slug),
    },
  });
});

export const listAdmin = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminBlogPosts(request.validated.query),
  });
});

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: {
      post: await createBlogPost(
        request.auth.userId,
        request.validated.body,
      ),
    },
  });
});

export const update = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      post: await updateBlogPost(
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const remove = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      post: await archiveBlogPost(request.validated.params.id),
    },
  });
});
