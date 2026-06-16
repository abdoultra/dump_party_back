import { ApiError } from "../../common/utils/api-error.js";
import {
  BlogPost,
  BLOG_POST_STATUSES,
} from "./blog-post.model.js";

const publicAuthorFields = "firstName lastName photo";

export async function listPublicBlogPosts(input) {
  return listBlogPosts(
    { status: BLOG_POST_STATUSES.PUBLISHED },
    input,
    { publishedAt: -1 },
    false,
  );
}

export async function getPublicBlogPost(slug) {
  const post = await BlogPost.findOne({
    slug,
    status: BLOG_POST_STATUSES.PUBLISHED,
  }).populate("author", publicAuthorFields);
  if (!post) throw new ApiError(404, "Blog post not found");

  BlogPost.updateOne({ _id: post._id }, { $inc: { views: 1 } }).catch(
    () => {},
  );
  return post;
}

export async function listAdminBlogPosts(input) {
  const filter = {};
  if (input.status) filter.status = input.status;
  return listBlogPosts(filter, input, { createdAt: -1 });
}

export async function createBlogPost(adminId, input) {
  const slug = await createUniqueSlug(input.slug ?? input.title);
  return BlogPost.create({
    ...input,
    slug,
    author: adminId,
    publishedAt:
      input.status === BLOG_POST_STATUSES.PUBLISHED
        ? new Date()
        : undefined,
  });
}

export async function updateBlogPost(postId, input) {
  const post = await BlogPost.findById(postId);
  if (!post) throw new ApiError(404, "Blog post not found");

  const wasPublished = post.status === BLOG_POST_STATUSES.PUBLISHED;
  const { slug: requestedSlug, ...changes } = input;
  Object.assign(post, changes);

  if (requestedSlug && requestedSlug !== post.slug) {
    post.slug = await createUniqueSlug(requestedSlug, post._id);
  }

  if (
    !wasPublished &&
    post.status === BLOG_POST_STATUSES.PUBLISHED &&
    !post.publishedAt
  ) {
    post.publishedAt = new Date();
  }

  await post.save();
  return post;
}

export async function archiveBlogPost(postId) {
  const post = await BlogPost.findByIdAndUpdate(
    postId,
    { $set: { status: BLOG_POST_STATUSES.ARCHIVED } },
    { returnDocument: "after" },
  );
  if (!post) throw new ApiError(404, "Blog post not found");
  return post;
}

async function listBlogPosts(
  baseFilter,
  input,
  sort,
  includeContent = true,
) {
  const { search, tag, page, limit } = input;
  const filter = { ...baseFilter };
  if (tag) filter.tags = tag;
  if (search) {
    const regex = new RegExp(escapeRegExp(search), "i");
    filter.$or = [
      { title: regex },
      { excerpt: regex },
      { content: regex },
      { tags: regex },
    ];
  }

  const [items, total] = await Promise.all([
    BlogPost.find(filter)
      .select(includeContent ? undefined : "-content")
      .populate("author", publicAuthorFields)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    BlogPost.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

async function createUniqueSlug(value, excludedId) {
  const base = slugify(value);
  let slug = base;
  let suffix = 2;

  while (
    await BlogPost.exists({
      slug,
      ...(excludedId ? { _id: { $ne: excludedId } } : {}),
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function slugify(value) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180);

  if (!slug) throw new ApiError(400, "Unable to generate blog slug");
  return slug;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
