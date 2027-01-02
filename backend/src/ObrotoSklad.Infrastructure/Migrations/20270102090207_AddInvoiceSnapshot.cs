using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ObrotoSklad.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddInvoiceSnapshot : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BuyerAddress",
                table: "Invoices",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "BuyerName",
                table: "Invoices",
                type: "character varying(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "BuyerNip",
                table: "Invoices",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ProductName",
                table: "InvoiceItems",
                type: "character varying(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            // Wcześniej wystawione faktury dostają obecne dane, czyli te, które pokazują dzisiaj.
            migrationBuilder.Sql(
                """
                UPDATE "Invoices" AS i
                SET "BuyerName" = c."Name", "BuyerNip" = c."NIP", "BuyerAddress" = c."Address"
                FROM "Orders" AS o
                JOIN "Customers" AS c ON c."Id" = o."CustomerId"
                WHERE o."Id" = i."OrderId";
                """);

            migrationBuilder.Sql(
                """
                UPDATE "InvoiceItems" AS ii
                SET "ProductName" = p."Name"
                FROM "Products" AS p
                WHERE p."Id" = ii."ProductId";
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BuyerAddress",
                table: "Invoices");

            migrationBuilder.DropColumn(
                name: "BuyerName",
                table: "Invoices");

            migrationBuilder.DropColumn(
                name: "BuyerNip",
                table: "Invoices");

            migrationBuilder.DropColumn(
                name: "ProductName",
                table: "InvoiceItems");
        }
    }
}
