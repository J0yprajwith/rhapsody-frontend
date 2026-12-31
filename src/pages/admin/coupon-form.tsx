import { ChevronRight, Dices, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router";
import ConfirmButton from "../../components/ConfirmButton";
import { Field } from "../../components/Field";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { randomCode } from "../../lib/coupon";
import { errorMessage } from "../../lib/errors";
import type { Coupon } from "../../lib/types";
import {
  useCouponQuery,
  useDeleteCouponMutation,
  useSaveCouponMutation,
} from "../../redux/api";

const Form = ({ coupon }: { coupon?: Coupon }) => {
  const navigate = useNavigate();
  const [code, setCode] = useState(coupon?.code ?? "");
  const [save, { isLoading: saving, error }] = useSaveCouponMutation();
  const [remove, { isLoading: deleting }] = useDeleteCouponMutation();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await save({
      id: coupon?._id,
      coupon: {
        code,
        amount: Number(form.get("amount")),
        minOrder: Number(form.get("minOrder")),
        maxUses: Number(form.get("maxUses")),
      },
    });
    if (!result.data) return;
    toast.success(result.data.message);
    navigate("/admin/coupons");
  };

  const handleDelete = async () => {
    const result = await remove(coupon!._id);
    if (!result.data) return toast.error(errorMessage(result.error));
    toast.success(result.data.message);
    navigate("/admin/coupons");
  };

  return (
    <form className="form form-wide" onSubmit={submit}>
      <div className="code-field">
        <Field
          label="Code"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase().replace(/\s/g, ""))}
          hint="What shoppers type. Capital letters do not matter."
          maxLength={40}
          autoComplete="off"
          required
        />
        <button type="button" className="button button-large" onClick={() => setCode(randomCode())}>
          <Dices aria-hidden="true" /> Make one up
        </button>
      </div>
      <div className="field-pair field-triple">
        <Field label="Discount (₹)" name="amount" type="number" min={1} step="0.01" defaultValue={coupon?.amount} required />
        <Field
          label="Smallest order (₹)"
          name="minOrder"
          type="number"
          min={0}
          defaultValue={coupon?.minOrder ?? 0}
          hint="0 means any order"
          required
        />
        <Field
          label="Total uses"
          name="maxUses"
          type="number"
          min={1}
          step={1}
          defaultValue={coupon?.maxUses ?? 1}
          hint={coupon ? `Used ${coupon.used ?? 0} so far` : "Across all shoppers"}
          required
        />
      </div>
      {error && (
        <p className="form-error" role="alert">
          {errorMessage(error)}
        </p>
      )}
      <div className="save-bar">
        <button type="submit" className="button button-primary button-large" disabled={saving}>
          {saving ? "Saving…" : coupon ? "Save changes" : "Add coupon"}
        </button>
        {coupon && (
          <ConfirmButton
            className="button button-danger button-large"
            title={`Delete ${coupon.code}?`}
            body="Shoppers can no longer use it. Orders that already used it keep their discount."
            confirm="Delete coupon"
            busy={deleting}
            onConfirm={handleDelete}
          >
            <Trash2 aria-hidden="true" /> Delete
          </ConfirmButton>
        )}
      </div>
    </form>
  );
};

const CouponForm = () => {
  const { id } = useParams();
  const { data, isLoading, error, refetch } = useCouponQuery(id ?? "", { skip: !id });
  useTitle(id ? (data?.code ?? "Coupon") : "Add coupon");

  if (isLoading) return <Loading label="Loading coupon" />;
  if (id && !data) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/admin/coupons">Coupons</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">{data?.code ?? "New"}</span>
      </nav>
      <h1>{data?.code ?? "Add a coupon"}</h1>
      <Form key={data?._id ?? "new"} coupon={data} />
    </>
  );
};

export default CouponForm;
