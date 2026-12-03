using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixnSeven.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddBillingAndCustomerProfile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BillingMethod",
                table: "Enterprises",
                type: "character varying(15)",
                maxLength: 15,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CardBrand",
                table: "Enterprises",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CardExpMonth",
                table: "Enterprises",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CardExpYear",
                table: "Enterprises",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CardHolder",
                table: "Enterprises",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CardLast4",
                table: "Enterprises",
                type: "character varying(4)",
                maxLength: 4,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "SubscriptionPayments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PlanId = table.Column<Guid>(type: "uuid", nullable: false),
                    PlanName = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    Period = table.Column<DateOnly>(type: "date", nullable: false),
                    AmountUsd = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    Method = table.Column<string>(type: "character varying(15)", maxLength: 15, nullable: false),
                    CardBrand = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    CardLast4 = table.Column<string>(type: "character varying(4)", maxLength: 4, nullable: true),
                    Reference = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
                    PaidAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EnterpriseId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SubscriptionPayments", x => x.Id);
                    table.CheckConstraint("CK_SubscriptionPayments_Amount", "\"AmountUsd\" >= 0");
                    table.CheckConstraint("CK_SubscriptionPayments_Last4", "\"CardLast4\" IS NULL OR \"CardLast4\" ~ '^[0-9]{4}$'");
                    table.CheckConstraint("CK_SubscriptionPayments_Method", "\"Method\" IN ('Tarjeta','Transferencia')");
                    table.ForeignKey(
                        name: "FK_SubscriptionPayments_Enterprises_EnterpriseId",
                        column: x => x.EnterpriseId,
                        principalTable: "Enterprises",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_SubscriptionPayments_Plans_PlanId",
                        column: x => x.PlanId,
                        principalTable: "Plans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.AddCheckConstraint(
                name: "CK_Enterprises_BillingMethod",
                table: "Enterprises",
                sql: "\"BillingMethod\" IS NULL OR \"BillingMethod\" IN ('Tarjeta','Transferencia')");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Enterprises_CardExpMonth",
                table: "Enterprises",
                sql: "\"CardExpMonth\" IS NULL OR \"CardExpMonth\" BETWEEN 1 AND 12");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Enterprises_CardLast4",
                table: "Enterprises",
                sql: "\"CardLast4\" IS NULL OR \"CardLast4\" ~ '^[0-9]{4}$'");

            migrationBuilder.CreateIndex(
                name: "IX_SubscriptionPayments_EnterpriseId_Period",
                table: "SubscriptionPayments",
                columns: new[] { "EnterpriseId", "Period" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_SubscriptionPayments_PlanId",
                table: "SubscriptionPayments",
                column: "PlanId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SubscriptionPayments");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Enterprises_BillingMethod",
                table: "Enterprises");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Enterprises_CardExpMonth",
                table: "Enterprises");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Enterprises_CardLast4",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "BillingMethod",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "CardBrand",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "CardExpMonth",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "CardExpYear",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "CardHolder",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "CardLast4",
                table: "Enterprises");
        }
    }
}
