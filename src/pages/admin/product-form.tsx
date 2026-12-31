import { ChevronRight, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router";
import ConfirmButton from "../../components/ConfirmButton";
import { Field, TextField } from "../../components/Field";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { errorMessage } from "../../lib/errors";
import { photoUrl } from "../../lib/format";
import type { Product } from "../../lib/types";
import {
  useCategoriesQuery,
  useDeleteProductMutation,
  useProductQuery,
  useSaveProductMutation,
} from "../../redux/api";

const MAX_PHOTO = 5 * 1024 * 1024;

const Form = ({ product }: { product?: Product }) => {
  const navigate = useNavigate();
  const { data: categories } = useCategoriesQuery();
  const [save, { isLoading: saving, error }] = useSaveProductMutation();
  const [remove, { isLoading: deleting }] = useDeleteProductMutation();
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [photoProblem, setPhotoProblem] = useState("");

  // Give the browser its memory back when the preview changes or closes.
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    form.delete("photo");
    if (photo) form.set("photo", photo.file);

    const result = await save({ id: product?._id, form });
    if (!result.data) return;
    toast.success(result.data.message);
    navigate("/admin/products");
  };

  const handleDelete = async () => {
    const result = await remove(product!._id);
    if (!result.data) return toast.error(errorMessage(result.error));
    toast.success(result.data.message);
    navigate("/admin/products");
  };

  return (
    <form className="form form-wide" onSubmit={submit}>
      <Field label="Name" name="name" defaultValue={product?.name} maxLength={120} required />
      <div className="field-pair">
        <Field
          label="Category"
          name="category"
          list="categories"
          defaultValue={product?.category}
          hint="Pick one or type a new one"
          maxLength={40}
          autoComplete="off"
          required
        />
        <Field
          label="Pack size"
          name="unit"
          optional
          defaultValue={product?.unit}
          hint="For example 500 g or 1 L"
          maxLength={30}
        />
        <datalist id="categories">
          {categories?.map(({ name }) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>
      <div className="field-pair field-triple">
        <Field label="Price (₹)" name="price" type="number" min={1} step="0.01" defaultValue={product?.price} required />
        <Field
          label="Printed price (₹)"
          name="mrp"
          optional
          type="number"
          min={0}
          step="0.01"
          defaultValue={product?.mrp || ""}
          hint="Shown struck through"
        />
        <Field label="Stock" name="stock" type="number" min={0} step={1} defaultValue={product?.stock} required />
      </div>
      <TextField
        label="Description"
        name="description"
        optional
        rows={4}
        maxLength={2000}
        defaultValue={product?.description}
      />
      <div className="photo-field">
        {(photo || product) && <img src={photo?.url ?? photoUrl(product!.photo)} alt="Product" />}
        <Field
          label={product ? "Change photo" : "Photo"}
          name="photo"
          type="file"
          optional={Boolean(product)}
          accept="image/jpeg,image/png,image/webp,image/avif"
          hint="JPG, PNG, WebP or AVIF, up to 5 MB"
          required={!product}
          onChange={(event) => {
            const file = event.target.files?.[0];
            const tooBig = Boolean(file && file.size > MAX_PHOTO);
            setPhotoProblem(tooBig ? "That photo is over 5 MB. Please pick a smaller one." : "");
            if (tooBig) event.target.value = "";
            setPhoto(file && !tooBig ? { file, url: URL.createObjectURL(file) } : null);
          }}
        />
      </div>
      {(photoProblem || error) && (
        <p className="form-error" role="alert">
          {photoProblem || errorMessage(error)}
        </p>
      )}
      <div className="save-bar">
        <button type="submit" className="button button-primary button-large" disabled={saving}>
          {saving ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
        {product && (
          <ConfirmButton
            className="button button-danger button-large"
            title={`Delete ${product.name}?`}
            body="It disappears from the store right away. Past orders keep their copy of it."
            confirm="Delete product"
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

const ProductForm = () => {
  const { id } = useParams();
  const { data, isLoading, error, refetch } = useProductQuery(id ?? "", { skip: !id });
  useTitle(id ? (data?.name ?? "Product") : "Add product");

  if (isLoading) return <Loading label="Loading product" />;
  if (id && !data) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/admin/products">Products</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">{data?.name ?? "New"}</span>
      </nav>
      <h1>{data?.name ?? "Add a product"}</h1>
      <Form key={data?._id ?? "new"} product={data} />
    </>
  );
};

export default ProductForm;
