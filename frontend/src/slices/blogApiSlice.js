// src/slices/blogApiSlice.js
import { apiSlice } from "./apiSlice";

const BLOG_URL = "/api/blog";
const ADMIN_BLOG_URL = "/api/admin/blog";

export const blogApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ===== Public =====
    getArticles: builder.query({
      query: ({ page = 1, category = "", lang = "", sort = "", month = "", featured = "" } = {}) => ({
        url: BLOG_URL,
        params: { page, category, lang, sort, month, featured },
      }),
      providesTags: ["Articles"],
    }),
    getBlogCategories: builder.query({
      query: () => ({ url: `${BLOG_URL}/categories` }),
      providesTags: ["Categories"],
    }),
    getBlogArchives: builder.query({
      query: () => ({ url: `${BLOG_URL}/archives` }),
      providesTags: ["Articles"],
    }),
    // Accepte un slug seul (FR) ou { slug, lang } — traduction (IDEA-026).
    getArticle: builder.query({
      query: (arg) => {
        const { slug, lang = "" } = typeof arg === "string" ? { slug: arg } : arg;
        return { url: `${BLOG_URL}/${slug}`, params: { lang } };
      },
    }),

    // ===== Admin =====
    getAdminArticles: builder.query({
      query: ({ page = 1, search = "", status = "" } = {}) => ({
        url: `${ADMIN_BLOG_URL}/articles`,
        params: { page, search, status },
      }),
      providesTags: ["AdminArticles"],
    }),
    createArticle: builder.mutation({
      query: (data) => ({
        url: `${ADMIN_BLOG_URL}/articles`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AdminArticles", "Articles", "AdminLogs"],
    }),
    updateArticle: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `${ADMIN_BLOG_URL}/articles/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["AdminArticles", "Articles", "AdminLogs"],
    }),
    deleteArticle: builder.mutation({
      query: (id) => ({
        url: `${ADMIN_BLOG_URL}/articles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AdminArticles", "Articles", "AdminLogs"],
    }),
    translateArticle: builder.mutation({
      query: (id) => ({
        url: `${ADMIN_BLOG_URL}/articles/${id}/translate`,
        method: "POST",
      }),
      invalidatesTags: ["AdminArticles", "Articles"],
    }),
    uploadBlogImage: builder.mutation({
      query: (formData) => ({
        url: `${ADMIN_BLOG_URL}/upload`,
        method: "POST",
        body: formData,
      }),
    }),
    createCategory: builder.mutation({
      query: (data) => ({
        url: `${ADMIN_BLOG_URL}/categories`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Categories", "AdminLogs"],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({
        url: `${ADMIN_BLOG_URL}/categories/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Categories", "AdminLogs"],
    }),
  }),
});

export const {
  useGetArticlesQuery,
  useGetBlogCategoriesQuery,
  useGetBlogArchivesQuery,
  useGetArticleQuery,
  useGetAdminArticlesQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
  useTranslateArticleMutation,
  useUploadBlogImageMutation,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
} = blogApiSlice;
