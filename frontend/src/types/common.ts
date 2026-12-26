/** Danh mục từ API luôn có mã (code) và tên hiển thị (name). */
export type CatalogItem = {
  code: string;
  name: string;
};

export type Paginated<T> = {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
};
