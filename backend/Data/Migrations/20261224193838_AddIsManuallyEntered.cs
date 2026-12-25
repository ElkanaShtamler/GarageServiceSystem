using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GarageService.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddIsManuallyEntered : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsManuallyEntered",
                table: "ServiceRecords",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsManuallyEntered",
                table: "ServiceRecords");
        }
    }
}
