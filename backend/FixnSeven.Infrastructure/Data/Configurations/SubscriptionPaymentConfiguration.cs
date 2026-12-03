using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using FixnSeven.Domain.Entities;
namespace FixnSeven.Infrastructure.Data.Configurations;

public class SubscriptionPaymentConfiguration : IEntityTypeConfiguration<SubscriptionPayment>
{
    public void Configure(EntityTypeBuilder<SubscriptionPayment> e)
    {
        e.ToTable(t =>
        {
            t.HasCheckConstraint("CK_SubscriptionPayments_Amount", "\"AmountUsd\" >= 0");
            t.HasCheckConstraint("CK_SubscriptionPayments_Method", "\"Method\" IN ('Tarjeta','Transferencia')");
            t.HasCheckConstraint("CK_SubscriptionPayments_Last4", "\"CardLast4\" IS NULL OR \"CardLast4\" ~ '^[0-9]{4}$'");
        });
        e.HasKey(x => x.Id);
        e.Property(x => x.Id).ValueGeneratedNever();
        e.Property(x => x.PlanName).HasMaxLength(60).IsRequired();
        e.Property(x => x.AmountUsd).HasPrecision(12, 2);
        e.Property(x => x.Method).HasMaxLength(15).IsRequired();
        e.Property(x => x.CardBrand).HasMaxLength(20);
        e.Property(x => x.CardLast4).HasMaxLength(4);
        e.Property(x => x.Reference).HasMaxLength(60);
        // Un solo pago por mes y empresa
        e.HasIndex(x => new { x.EnterpriseId, x.Period }).IsUnique();

        e.HasOne<Enterprise>().WithMany().HasForeignKey(x => x.EnterpriseId).OnDelete(DeleteBehavior.Restrict);
        e.HasOne<Plan>().WithMany().HasForeignKey(x => x.PlanId).OnDelete(DeleteBehavior.Restrict);
    }
}
