import { Plus } from "lucide-react";
import { Link } from "react-router";
import DataTable from "../../components/DataTable";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { money } from "../../lib/format";
import { useCouponsQuery } from "../../redux/api";

const Coupons = () => {
  useTitle("Coupons");
  const { data, isLoading, error, refetch } = useCouponsQuery();

  if (isLoading) return <Loading label="Loading coupons" />;
  if (!data) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <header className="page-title">
        <h1>Coupons</h1>
        <Link to="/admin/coupons/new" className="button button-primary">
          <Plus aria-hidden="true" /> Add coupon
        </Link>
      </header>
      <DataTable
        rows={data}
        rowKey={(coupon) => coupon._id}
        searchText={(coupon) => coupon.code}
        noun="coupon"
        empty="No coupons yet."
        columns={[
          {
            header: "Code",
            sortBy: (coupon) => coupon.code,
            cell: (coupon) => <Link to={`/admin/coupons/${coupon._id}`}>{coupon.code}</Link>,
          },
          {
            header: "Discount",
            numeric: true,
            sortBy: (coupon) => coupon.amount,
            cell: (coupon) => money(coupon.amount),
          },
          {
            header: "Smallest order",
            numeric: true,
            sortBy: (coupon) => coupon.minOrder ?? 0,
            cell: (coupon) => (coupon.minOrder ? money(coupon.minOrder) : "Any"),
          },
          {
            header: "Used",
            numeric: true,
            sortBy: (coupon) => coupon.used ?? 0,
            cell: (coupon) => {
              const [used, max] = [coupon.used ?? 0, coupon.maxUses ?? 1];
              return used >= max ? (
                <span className="pill">Used up</span>
              ) : (
                `${used} of ${max}`
              );
            },
          },
        ]}
      />
    </>
  );
};

export default Coupons;
