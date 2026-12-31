import { Link } from "react-router";
import DataTable from "../../components/DataTable";
import { StatusPill } from "../../components/Order";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { customerName, money, orderNumber, shortDate, unitsIn } from "../../lib/format";
import { useAllOrdersQuery } from "../../redux/api";

const AdminOrders = () => {
  useTitle("Orders");
  const { data, isLoading, error, refetch } = useAllOrdersQuery();

  if (isLoading) return <Loading label="Loading orders" />;
  if (!data) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <h1>Orders</h1>
      <DataTable
        rows={data}
        rowKey={(order) => order._id}
        searchText={(order) => `${orderNumber(order._id)} ${customerName(order)} ${order.status}`}
        noun="order"
        empty="No orders yet."
        columns={[
          {
            header: "Order",
            cell: (order) => <Link to={`/admin/orders/${order._id}`}>{orderNumber(order._id)}</Link>,
          },
          {
            header: "Date",
            sortBy: (order) => order.createdAt,
            cell: (order) => shortDate(order.createdAt),
          },
          { header: "Customer", sortBy: customerName, cell: customerName },
          { header: "Items", numeric: true, sortBy: unitsIn, cell: unitsIn },
          {
            header: "Total",
            numeric: true,
            sortBy: (order) => order.total,
            cell: (order) => money(order.total),
          },
          {
            header: "Status",
            sortBy: (order) => order.status,
            cell: (order) => <StatusPill status={order.status} />,
          },
        ]}
      />
    </>
  );
};

export default AdminOrders;
