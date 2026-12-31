import { Plus } from "lucide-react";
import { Link } from "react-router";
import DataTable from "../../components/DataTable";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { money, photoUrl, title } from "../../lib/format";
import { useAdminProductsQuery } from "../../redux/api";

const AdminProducts = () => {
  useTitle("Products");
  const { data, isLoading, error, refetch } = useAdminProductsQuery();

  if (isLoading) return <Loading label="Loading products" />;
  if (!data) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <header className="page-title">
        <h1>Products</h1>
        <Link to="/admin/products/new" className="button button-primary">
          <Plus aria-hidden="true" /> Add product
        </Link>
      </header>
      <DataTable
        rows={data}
        rowKey={(product) => product._id}
        searchText={(product) => `${product.name} ${product.category}`}
        noun="product"
        empty="No products yet. Add your first one."
        columns={[
          {
            header: "Product",
            sortBy: (product) => product.name,
            cell: (product) => (
              <span className="cell-with-photo">
                <img src={photoUrl(product.photo)} alt="" loading="lazy" />
                <Link to={`/admin/products/${product._id}`}>{product.name}</Link>
              </span>
            ),
          },
          {
            header: "Category",
            sortBy: (product) => product.category,
            cell: (product) => title(product.category),
          },
          {
            header: "Price",
            numeric: true,
            sortBy: (product) => product.price,
            cell: (product) => money(product.price),
          },
          {
            header: "Stock",
            numeric: true,
            sortBy: (product) => product.stock,
            cell: (product) =>
              product.stock < 1 ? (
                <span className="pill pill-error">Sold out</span>
              ) : product.stock <= 5 ? (
                <span className="pill pill-amber">{product.stock}</span>
              ) : (
                product.stock
              ),
          },
        ]}
      />
    </>
  );
};

export default AdminProducts;
