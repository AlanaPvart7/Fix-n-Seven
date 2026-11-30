using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixnSeven.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkshopProfile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Address",
                table: "Enterprises",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "City",
                table: "Enterprises",
                type: "character varying(80)",
                maxLength: 80,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "Enterprises",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsListed",
                table: "Enterprises",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<double>(
                name: "Latitude",
                table: "Enterprises",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Longitude",
                table: "Enterprises",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OpeningHours",
                table: "Enterprises",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Phone",
                table: "Enterprises",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "WhatsApp",
                table: "Enterprises",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Enterprises_IsListed_City",
                table: "Enterprises",
                columns: new[] { "IsListed", "City" });

            migrationBuilder.AddCheckConstraint(
                name: "CK_Enterprises_Coordinates",
                table: "Enterprises",
                sql: "(\"Latitude\" IS NULL) = (\"Longitude\" IS NULL)");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Enterprises_Latitude",
                table: "Enterprises",
                sql: "\"Latitude\" IS NULL OR \"Latitude\" BETWEEN -90 AND 90");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Enterprises_Listed",
                table: "Enterprises",
                sql: "NOT \"IsListed\" OR (\"City\" IS NOT NULL AND \"Address\" IS NOT NULL AND \"Phone\" IS NOT NULL AND \"Latitude\" IS NOT NULL)");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Enterprises_Longitude",
                table: "Enterprises",
                sql: "\"Longitude\" IS NULL OR \"Longitude\" BETWEEN -180 AND 180");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Enterprises_IsListed_City",
                table: "Enterprises");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Enterprises_Coordinates",
                table: "Enterprises");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Enterprises_Latitude",
                table: "Enterprises");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Enterprises_Listed",
                table: "Enterprises");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Enterprises_Longitude",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "Address",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "City",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "IsListed",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "Latitude",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "Longitude",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "OpeningHours",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "Phone",
                table: "Enterprises");

            migrationBuilder.DropColumn(
                name: "WhatsApp",
                table: "Enterprises");
        }
    }
}
