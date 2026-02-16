import { supabase } from "../supabase/client";
import type {
    Invoice,
    InvoiceItem,
    InvoicePayment,
    CustomerWallet,
    WalletTransaction,
    CashShift,
    ExpenseCategory,
    Expense
} from "../../types/finance";

async function getMyCenterId() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .eq('active', true)
        .maybeSingle();

    return data?.dive_center_id;
}

export const financeApi = {
    // Invoices
    async getInvoices(limit = 50) {
        const { data, error } = await supabase
            .from("invoices")
            .select("*, customer:customers!customer_id(full_name, email)")
            .order("created_at", { ascending: false })
            .limit(limit);
        if (error) throw error;
        return data;
    },

    async getInvoiceById(id: string) {
        const { data, error } = await supabase
            .from("invoices")
            .select("*, items:invoice_items(*), payments:invoice_payments(*), customer:customers!customer_id(*)")
            .eq("id", id)
            .single();
        if (error) throw error;
        return data;
    },

    async createInvoice(invoice: Partial<Invoice>, items: Partial<InvoiceItem>[]) {
        const centerId = invoice.dive_center_id || await getMyCenterId();
        const { data: { user } } = await supabase.auth.getUser();

        const { data: inv, error: invError } = await supabase
            .from("invoices")
            .insert({ ...invoice, dive_center_id: centerId, created_by: user?.id })
            .select()
            .single();

        if (invError) throw invError;

        const itemsWithInv = items.map(item => ({ ...item, invoice_id: inv.id, dive_center_id: centerId }));
        const { error: itemsError } = await supabase
            .from("invoice_items")
            .insert(itemsWithInv);

        if (itemsError) throw itemsError;
        return inv;
    },

    async voidInvoice(id: string) {
        const { error } = await supabase
            .from("invoices")
            .update({ status: "void" })
            .eq("id", id);
        if (error) throw error;
    },

    // Payments
    async addPayment(payment: Partial<InvoicePayment>) {
        const centerId = payment.dive_center_id || await getMyCenterId();
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
            .from("invoice_payments")
            .insert({ ...payment, dive_center_id: centerId, created_by: user?.id })
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    // Wallets
    async getCustomerWallet(customerId: string) {
        const { data, error } = await supabase
            .from("customer_wallets")
            .select("*")
            .eq("customer_id", customerId)
            .maybeSingle();
        if (error) throw error;
        return data;
    },

    // Cash Shifts
    async getActiveShift() {
        const { data, error } = await supabase
            .from("cash_shifts")
            .select("*")
            .eq("status", "open")
            .maybeSingle();
        if (error) throw error;
        return data;
    },

    async openShift(openingAmount: number) {
        const centerId = await getMyCenterId();
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
            .from("cash_shifts")
            .insert({
                dive_center_id: centerId,
                opening_amount: openingAmount,
                status: "open",
                opened_by: user?.id
            })
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async closeShift(shiftId: string, closingAmount: number) {
        const { data: { user } } = await supabase.auth.getUser();
        const { data, error } = await supabase
            .from("cash_shifts")
            .update({
                closing_amount: closingAmount,
                status: "closed",
                closed_at: new Date().toISOString(),
                closed_by: user?.id
            })
            .eq("id", shiftId)
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    // Expenses
    async getExpenseCategories() {
        const { data, error } = await supabase
            .from("expense_categories")
            .select("*")
            .order("name");
        if (error) throw error;
        return data;
    },

    async getExpenses(limit = 50) {
        const { data, error } = await supabase
            .from("expenses")
            .select("*, category:expense_categories!category_id(name, cost_center)")
            .order("expense_date", { ascending: false })
            .limit(limit);
        if (error) throw error;
        return data;
    },

    async createExpense(expense: Partial<Expense>) {
        const centerId = expense.dive_center_id || await getMyCenterId();
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
            .from("expenses")
            .insert({ ...expense, dive_center_id: centerId, created_by: user?.id })
            .select()
            .single();
        if (error) throw error;
        return data;
    }
};
