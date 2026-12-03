using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using FixnSeven.Domain.Entities;
namespace FixnSeven.Infrastructure.Data.Configurations;

public class EnterpriseConfiguration : IEntityTypeConfiguration<Enterprise>
{
    public void Configure(EntityTypeBuilder<Enterprise> e)
    {
        e.HasKey(x => x.Id);
        e.Property(x => x.Id).ValueGeneratedNever();
        e.Property(x => x.Name).HasMaxLength(120).IsRequired();
        e.Property(x => x.LogoUrl).HasMaxLength(500);

        // Perfil publico (catalogo de talleres)
        e.Property(x => x.Description).HasMaxLength(500);
        e.Property(x => x.City).HasMaxLength(80);
        e.Property(x => x.Address).HasMaxLength(200);
        e.Property(x => x.Phone).HasMaxLength(20);
        e.Property(x => x.WhatsApp).HasMaxLength(20);
        e.Property(x => x.OpeningHours).HasMaxLength(120);
        e.HasIndex(x => new { x.IsListed, x.City });

        // Metodo de pago de la mensualidad
        e.Property(x => x.BillingMethod).HasMaxLength(15);
        e.Property(x => x.CardHolder).HasMaxLength(120);
        e.Property(x => x.CardBrand).HasMaxLength(20);
        e.Property(x => x.CardLast4).HasMaxLength(4);
        e.ToTable(t =>
        {
            t.HasCheckConstraint("CK_Enterprises_Latitude", "\"Latitude\" IS NULL OR \"Latitude\" BETWEEN -90 AND 90");
            t.HasCheckConstraint("CK_Enterprises_Longitude", "\"Longitude\" IS NULL OR \"Longitude\" BETWEEN -180 AND 180");
            // Las coordenadas van juntas: las dos o ninguna
            t.HasCheckConstraint("CK_Enterprises_Coordinates", "(\"Latitude\" IS NULL) = (\"Longitude\" IS NULL)");
            // Para aparecer en el catalogo hacen falta ciudad, direccion, telefono y ubicacion
            t.HasCheckConstraint("CK_Enterprises_Listed",
                "NOT \"IsListed\" OR (\"City\" IS NOT NULL AND \"Address\" IS NOT NULL AND \"Phone\" IS NOT NULL AND \"Latitude\" IS NOT NULL)");
            t.HasCheckConstraint("CK_Enterprises_BillingMethod", "\"BillingMethod\" IS NULL OR \"BillingMethod\" IN ('Tarjeta','Transferencia')");
            t.HasCheckConstraint("CK_Enterprises_CardLast4", "\"CardLast4\" IS NULL OR \"CardLast4\" ~ '^[0-9]{4}$'");
            t.HasCheckConstraint("CK_Enterprises_CardExpMonth", "\"CardExpMonth\" IS NULL OR \"CardExpMonth\" BETWEEN 1 AND 12");
        });

        e.HasOne<EnterpriseType>().WithMany().HasForeignKey(x => x.EnterpriseTypeId).OnDelete(DeleteBehavior.Restrict);
        e.HasOne<Plan>().WithMany().HasForeignKey(x => x.PlanId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> e)
    {
        e.HasKey(x => x.Id);
        e.Property(x => x.Id).ValueGeneratedNever();
        e.HasAlternateKey(x => new { x.EnterpriseId, x.Id });   // para las FK compuestas de después
        e.Property(x => x.FullName).HasMaxLength(120).IsRequired();
        e.Property(x => x.Phone).HasMaxLength(20).IsRequired();
        e.Property(x => x.Email).HasMaxLength(254);
        e.HasOne<Enterprise>().WithMany().HasForeignKey(x => x.EnterpriseId).OnDelete(DeleteBehavior.Restrict);
    }
}