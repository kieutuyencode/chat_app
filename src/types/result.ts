export type TResult<T = any> = {
  status: boolean;
  message?: string;
  data: T;
};

export type TPaginationResult<T = any, TField = {}> = TResult<
  {
    count: number;
    rows: T[];
    page: number;
    limit: number;
  } & TField
>;
