/**
 * Adds a South Korea (KR / KRW) region, tax region, Seoul stock location,
 * and domestic shipping options on top of the initial store seed.
 *
 * Run after initial migrations:
 *   cd apps/backend && pnpm exec medusa exec ./src/scripts/seed-korea-region.ts
 *
 * Safe to re-run: existing KR region, KRW currency, tax region, or Seoul
 * warehouse entries are skipped.
 */
import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
  Modules,
} from "@medusajs/framework/utils"
import {
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies"

const KR_REGION_STORE_POLICIES = {
  ...DEFAULT_REGION_STORE_POLICIES,
  return_window_days: 7,
  shipping_rate: 3000,
  handling_days_min: 1,
  handling_days_max: 2,
  transit_days_min: 1,
  transit_days_max: 3,
}

export default async function seedKoreaRegion({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  )

  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.currency_code", "supported_currencies.is_default"],
  })
  const store = stores[0]

  if (store) {
    const existingCurrencies = (
      (store.supported_currencies ?? []) as (
        | { currency_code?: string | null; is_default?: boolean | null }
        | null
      )[]
    )
      .filter((currency): currency is { currency_code: string; is_default?: boolean | null } =>
        Boolean(currency?.currency_code)
      )

    const hasKrw = existingCurrencies.some(
      (currency) => currency.currency_code.toLowerCase() === "krw"
    )

    if (!hasKrw) {
      await updateStoresWorkflow(container).run({
        input: {
          selector: { id: store.id },
          update: {
            supported_currencies: [
              ...existingCurrencies.map((currency) => ({
                currency_code: currency.currency_code,
                is_default: Boolean(currency.is_default),
              })),
              {
                currency_code: "krw",
                is_default: false,
              },
            ],
          },
        },
      })
      logger.info("Added KRW to store supported currencies.")
    }
  }

  const { data: existingRegions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code", "countries.iso_2"],
  })

  let koreaRegionId = existingRegions.find((region) =>
    ((region.countries ?? []) as ({ iso_2?: string | null } | null)[]).some(
      (country) => country?.iso_2?.toLowerCase() === "kr"
    )
  )?.id

  if (!koreaRegionId) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "South Korea",
            currency_code: "krw",
            countries: ["kr"],
            payment_providers: ["pp_system_default"],
            metadata: KR_REGION_STORE_POLICIES,
          },
        ],
      },
    })
    koreaRegionId = result[0].id
    logger.info("Created South Korea (KRW) region.")
  } else {
    logger.info(`South Korea region already exists (${koreaRegionId}).`)
  }

  const { data: existingTaxRegions } = await query.graph({
    entity: "tax_region",
    fields: ["id", "country_code"],
  })
  const hasKrTax = existingTaxRegions.some(
    (taxRegion) => taxRegion.country_code?.toLowerCase() === "kr"
  )

  if (!hasKrTax) {
    await createTaxRegionsWorkflow(container).run({
      input: [
        {
          country_code: "kr",
          provider_id: "tp_system",
        },
      ],
    })
    logger.info("Created tax region for KR.")
  }

  const { data: existingLocations } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name"],
  })
  const existingSeoulLocation = existingLocations.find(
    (location) => location.name === "Seoul Warehouse"
  )

  if (!existingSeoulLocation) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: "Seoul Warehouse",
            address: {
              city: "Seoul",
              country_code: "KR",
              address_1: "",
            },
          },
        ],
      },
    })
    const seoulLocationId = result[0].id

    await link.create({
      [Modules.STOCK_LOCATION]: {
        stock_location_id: seoulLocationId,
      },
      [Modules.FULFILLMENT]: {
        fulfillment_provider_id: "manual_manual",
      },
    })

    const { data: salesChannels } = await query.graph({
      entity: "sales_channel",
      fields: ["id"],
    })
    if (salesChannels[0]) {
      await linkSalesChannelsToStockLocationWorkflow(container).run({
        input: {
          id: seoulLocationId,
          add: [salesChannels[0].id],
        },
      })
    }

    const { data: shippingProfiles } = await query.graph({
      entity: "shipping_profile",
      fields: ["id"],
    })
    const shippingProfile = shippingProfiles[0]

    if (shippingProfile) {
      const fulfillmentSet =
        await fulfillmentModuleService.createFulfillmentSets({
          name: "Seoul Warehouse delivery",
          type: "shipping",
          service_zones: [
            {
              name: "South Korea",
              geo_zones: [
                {
                  country_code: "kr",
                  type: "country",
                },
              ],
            },
          ],
        })

      await link.create({
        [Modules.STOCK_LOCATION]: {
          stock_location_id: seoulLocationId,
        },
        [Modules.FULFILLMENT]: {
          fulfillment_set_id: fulfillmentSet.id,
        },
      })

      await createShippingOptionsWorkflow(container).run({
        input: [
          {
            name: "일반 배송 (Standard)",
            price_type: "flat",
            provider_id: "manual_manual",
            service_zone_id: fulfillmentSet.service_zones[0].id,
            shipping_profile_id: shippingProfile.id,
            type: {
              label: "일반 배송",
              description: "영업일 기준 1~3일 이내 도착",
              code: "kr-standard",
            },
            prices: [
              {
                currency_code: "krw",
                amount: 3000,
              },
              {
                region_id: koreaRegionId,
                amount: 3000,
              },
            ],
            rules: [
              {
                attribute: "enabled_in_store",
                value: "true",
                operator: "eq",
              },
              {
                attribute: "is_return",
                value: "false",
                operator: "eq",
              },
            ],
          },
          {
            name: "빠른 배송 (Express)",
            price_type: "flat",
            provider_id: "manual_manual",
            service_zone_id: fulfillmentSet.service_zones[0].id,
            shipping_profile_id: shippingProfile.id,
            type: {
              label: "빠른 배송",
              description: "당일 출고 / 익일 도착 예정",
              code: "kr-express",
            },
            prices: [
              {
                currency_code: "krw",
                amount: 5000,
              },
              {
                region_id: koreaRegionId,
                amount: 5000,
              },
            ],
            rules: [
              {
                attribute: "enabled_in_store",
                value: "true",
                operator: "eq",
              },
              {
                attribute: "is_return",
                value: "false",
                operator: "eq",
              },
            ],
          },
        ],
      })
      logger.info("Created Seoul Warehouse and KRW domestic shipping options.")
    }
  } else {
    logger.info(`Seoul Warehouse already exists (${existingSeoulLocation.id}).`)
  }
}
