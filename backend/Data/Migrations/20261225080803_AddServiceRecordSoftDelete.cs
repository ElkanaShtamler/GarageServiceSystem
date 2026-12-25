using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GarageService.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddServiceRecordSoftDelete : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "ServiceRecords",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DeletedByUserId",
                table: "ServiceRecords",
                type: "INTEGER",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "ServiceRecords",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateIndex(
                name: "IX_ServiceRecords_DeletedByUserId",
                table: "ServiceRecords",
                column: "DeletedByUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_ServiceRecords_Users_DeletedByUserId",
                table: "ServiceRecords",
                column: "DeletedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ServiceRecords_Users_DeletedByUserId",
                table: "ServiceRecords");

            migrationBuilder.DropIndex(
                name: "IX_ServiceRecords_DeletedByUserId",
                table: "ServiceRecords");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "ServiceRecords");

            migrationBuilder.DropColumn(
                name: "DeletedByUserId",
                table: "ServiceRecords");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "ServiceRecords");
        }
    }
}
