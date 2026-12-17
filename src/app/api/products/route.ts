
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// GET: Retrieve all products

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("active") === "true";

    let query = supabaseAdmin
      .from("products")
      .select("*")
      .order("name", { ascending: true });

    if (activeOnly) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json({
      success: true,
      products: data || [],
    });
  } catch (error) {
    console.error("Products GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve products.",
      },
      { status: 500 }
    );
  }
}


// POST: Add a new product
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      name,
      category,
      description,
      unit,
      min_order_quantity,
      price_per_unit,
      is_active,
    } = body;

    if (!name?.trim() || !category?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Product name and category are required.",
        },
        { status: 400 }
      );
    }

    const minimumQuantity = Number(min_order_quantity ?? 1);

    if (!Number.isFinite(minimumQuantity) || minimumQuantity <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Minimum order quantity must be greater than zero.",
        },
        { status: 400 }
      );
    }

    const price =
      price_per_unit === "" || price_per_unit == null
        ? null
        : Number(price_per_unit);

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid product price.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("products")
      .insert({
        name: name.trim(),
        category: category.trim(),
        description: description || null,
        unit: unit || "kg",
        min_order_quantity: minimumQuantity,
        price_per_unit: price,
        is_active: is_active ?? true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Product added successfully.",
      product: data,
    });
  } catch (error) {
    console.error("Products POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add product. Check whether the product already exists.",
      },
      { status: 500 }
    );
  }
}
