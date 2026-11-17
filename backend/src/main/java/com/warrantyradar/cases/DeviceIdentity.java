package com.warrantyradar.cases;

import java.time.Instant;

public class DeviceIdentity {
    private String brand;
    private String category; // washing_machine, refrigerator, microwave, air_conditioner
    private String modelRaw; // exact text from plate
    private String modelNormalized; // normalized identifier
    private String serialRaw;
    private Instant purchaseDate;
    private String market = "IN";
    private String failureComponent; // motor, drum, drain_pump, compressor, pcb

    public DeviceIdentity() {}

    public DeviceIdentity(String brand, String category, String modelRaw, String modelNormalized, String serialRaw, Instant purchaseDate, String market, String failureComponent) {
        this.brand = brand;
        this.category = category;
        this.modelRaw = modelRaw;
        this.modelNormalized = modelNormalized;
        this.serialRaw = serialRaw;
        this.purchaseDate = purchaseDate;
        this.market = market != null ? market : "IN";
        this.failureComponent = failureComponent;
    }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getModelRaw() { return modelRaw; }
    public void setModelRaw(String modelRaw) { this.modelRaw = modelRaw; }

    public String getModelNormalized() { return modelNormalized; }
    public void setModelNormalized(String modelNormalized) { this.modelNormalized = modelNormalized; }

    public String getSerialRaw() { return serialRaw; }
    public void setSerialRaw(String serialRaw) { this.serialRaw = serialRaw; }

    public Instant getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(Instant purchaseDate) { this.purchaseDate = purchaseDate; }

    public String getMarket() { return market; }
    public void setMarket(String market) { this.market = market; }

    public String getFailureComponent() { return failureComponent; }
    public void setFailureComponent(String failureComponent) { this.failureComponent = failureComponent; }
}
