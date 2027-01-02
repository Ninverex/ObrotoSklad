using System;
using ObrotoSklad.Domain.Enums;

namespace ObrotoSklad.Domain.Entities;

public class Invoice
{
    public int Id { get; set; }
    public required string InvoiceNumber { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }
    // Dane nabywcy z chwili wystawienia. Późniejsza zmiana klienta nie zmienia faktury.
    public required string BuyerName { get; set; }
    public required string BuyerNip { get; set; }
    public required string BuyerAddress { get; set; }
    public DateOnly IssueDate { get; set; }
    public DateOnly DueDate { get; set; }
    public InvoiceStatus Status { get; set; }
    public decimal TotalNet { get; set; }
    public decimal TotalVat { get; set; }
    public decimal TotalGross { get; set; }

     public List<InvoiceItem> Items { get; set; } = new();
}
