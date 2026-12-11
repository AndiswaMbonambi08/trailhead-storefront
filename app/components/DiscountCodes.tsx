import { useId } from "react";
import { useCart, useCartForm } from "~/lib/cart";
import { discountStatus } from "~/lib/discount-status.mjs";

export function DiscountCodes() {
  const id = useId();
  const cart = useCart((state) => state.data);
  const pending = useCart((state) => state.pending);
  const loading = useCart((state) => state.loading);
  const errors = useCart((state) => state.errors);
  const revalidating = useCart(
    (state) => "revalidating" in state && state.revalidating === true,
  );
  const { formProps, register } = useCartForm();
  const updating = loading || revalidating || Boolean(pending.cost) ||
    pending.lines.size > 0 || pending.discountCodes.size > 0;

  const codes = new Map(
    cart.discountCodes.map((entry) => [entry.code.toUpperCase(), entry]),
  );
  for (const code of pending.discountCodes) {
    const key = code.toUpperCase();
    if (!codes.has(key)) codes.set(key, { code, applicable: false });
  }

  const messages = [
    ...errors.network,
    ...errors.cart.userErrors,
  ].map((error) => error.message);

  return (
    <section className="mb-4 space-y-3" aria-labelledby={id}>
      <h2 id={id} className="text-sm font-medium">Discount codes</h2>
      <form {...formProps()} className="flex flex-wrap gap-2">
        <label htmlFor={id + "-input"} className="sr-only">Discount code</label>
        <input
          {...register("discountCode", { defaultValue: "" })}
          id={id + "-input"}
          required
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="Enter discount code"
          className="border-border min-w-0 flex-1 rounded border p-2 text-sm"
        />
        <button
          {...register("discount-apply")}
          disabled={updating}
          className="button-primary rounded px-3 py-2 text-sm disabled:opacity-50"
        >
          Apply
        </button>
      </form>
      <div role="status" aria-live="polite" aria-atomic="true">
        {Array.from(codes.values()).map((entry) => (
          <div key={entry.code.toUpperCase()} className="mb-2 text-sm">
            <p>
              <strong>{entry.code}</strong>: {discountStatus({
                code: entry.code,
                applicable: entry.applicable,
                pending: updating,
              })}
            </p>
            <form {...formProps()}>
              <input
                type="hidden"
                {...register("discountCode", { value: entry.code })}
              />
              <button
                {...register("discount-remove")}
                disabled={updating}
                aria-label={"Remove discount code " + entry.code}
                className="text-sm underline disabled:opacity-50"
              >
                Remove
              </button>
            </form>
          </div>
        ))}
      </div>
      {messages.length ? (
        <div role="alert" className="text-critical text-sm">
          {messages.map((message, index) => <p key={index}>{message}</p>)}
        </div>
      ) : null}
    </section>
  );
}
