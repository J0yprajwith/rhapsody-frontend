import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmButton from "../../components/ConfirmButton";
import DataTable from "../../components/DataTable";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { errorMessage } from "../../lib/errors";
import { shortDate, title } from "../../lib/format";
import { useAllUsersQuery, useDeleteUserMutation } from "../../redux/api";
import { useAppSelector } from "../../redux/store";

const Customers = () => {
  useTitle("Customers");
  const me = useAppSelector((state) => state.user.user);
  const { data, isLoading, error, refetch } = useAllUsersQuery();
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation();

  if (isLoading) return <Loading label="Loading customers" />;
  if (!data) return <ErrorState error={error} onRetry={refetch} />;

  const remove = async (id: string) => {
    const result = await deleteUser(id);
    if (result.data) toast.success(result.data.message);
    else toast.error(errorMessage(result.error));
  };

  return (
    <>
      <h1>Customers</h1>
      <DataTable
        rows={data}
        rowKey={(user) => user._id}
        searchText={(user) => `${user.name} ${user.email} ${user.role}`}
        noun="customer"
        empty="Nobody has signed in yet."
        columns={[
          {
            header: "Name",
            sortBy: (user) => user.name,
            cell: (user) => (
              <span className="cell-with-photo">
                {user.photo ? (
                  <img src={user.photo} alt="" loading="lazy" referrerPolicy="no-referrer" />
                ) : (
                  <span className="initial" aria-hidden="true">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                {user.name}
              </span>
            ),
          },
          { header: "Email", sortBy: (user) => user.email, cell: (user) => user.email },
          {
            header: "Role",
            sortBy: (user) => user.role,
            cell: (user) =>
              user.role === "admin" ? <span className="pill pill-blue">Admin</span> : "Customer",
          },
          {
            header: "Gender",
            sortBy: (user) => user.gender ?? "",
            cell: (user) => (user.gender ? title(user.gender) : <span className="muted">Not shared</span>),
          },
          {
            header: "Joined",
            sortBy: (user) => user.createdAt,
            cell: (user) => shortDate(user.createdAt),
          },
          {
            header: "Actions",
            cell: (user) =>
              user._id === me?._id ? (
                <span className="muted">You</span>
              ) : (
                <ConfirmButton
                  className="icon-button"
                  label={`Delete ${user.name}`}
                  title={`Delete ${user.name}?`}
                  body="Their account is removed. Their past orders stay in your records without a name."
                  confirm="Delete customer"
                  busy={deleting}
                  onConfirm={() => remove(user._id)}
                >
                  <Trash2 />
                </ConfirmButton>
              ),
          },
        ]}
      />
    </>
  );
};

export default Customers;
