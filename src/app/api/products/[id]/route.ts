
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Context = {
  params: Promise<{ id: string }>;
};

// UPDATE PRODUCT
export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const allowedFields = [
      "name",
      "category",
      "description",
      "unit",
      "min_order_quantity",
      "price_per_unit",
      "is_active",
    ];

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided." },
        { status: 400 }
      );
    }

    if ("name" in updates && !(updates.name as string)?.trim()) {
      return NextResponse.json(
        { success: false, message: "Product name is required." },
        { status: 400 }
      );
    }

    if (
      "min_order_quantity" in updates &&
      (!Number.isFinite(Number(updates.min_order_quantity)) ||
        Number(updates.min_order_quantity) <= 0)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid minimum order quantity." },
        { status: 400 }
      );
    }

    if ("price_per_unit" in updates) {
      const price =
        updates.price_per_unit === "" || updates.price_per_unit == null
          ? null
          : Number(updates.price_per_unit);

      if (price !== null && (!Number.isFinite(price) || price < 0)) {
        return NextResponse.json(
          { success: false, message: "Invalid product price." },
          { status: 400 }
        );
      }

      updates.price_per_unit = price;
    }

    const { data, error } = await supabaseAdmin
      .from("products")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Product updated successfully.",
      product: data,
    });
  } catch (error) {
    console.error("Product PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update product." },
      { status: 500 }
    );
  }
}

// DELETE PRODUCT
export async function DELETE(
  request: Request,
  context: Context
) {
  try {
    const { id } = await context.params;

    const { error } = await supabaseAdmin
      .from("products")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Product DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete product." },
      { status: 500 }
    );
  }
}
