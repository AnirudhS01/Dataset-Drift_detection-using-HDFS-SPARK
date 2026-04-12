import pyspark
from pyspark.sql import SparkSession
import pyspark.sql.functions as F
from pyspark.sql.types import DoubleType, IntegerType, FloatType, LongType
import os

def detect_drift(reference_file: str, target_file: str):
    spark = SparkSession.builder \
        .appName("DriftDetector") \
        .master("local[*]") \
        .config("spark.driver.memory", "2g") \
        .getOrCreate()
        
    namenode = "hdfs://namenode:9000"
    ref_path = f"{namenode}/datasets/{reference_file}"
    tgt_path = f"{namenode}/datasets/{target_file}"
    
    try:
        df_ref = spark.read.csv(ref_path, header=True, inferSchema=True)
        df_tgt = spark.read.csv(tgt_path, header=True, inferSchema=True)
        
        metrics = []
        total_drift = 0.0
        
        numeric_types = (DoubleType, IntegerType, FloatType, LongType)
        numeric_cols = [f.name for f in df_ref.schema.fields if isinstance(f.dataType, numeric_types)]
        
        for col in numeric_cols:
            if col not in df_tgt.columns:
                continue
                
            ref_stats = df_ref.select(F.mean(col).alias('mean'), F.var_samp(col).alias('var')).first()
            tgt_stats = df_tgt.select(F.mean(col).alias('mean'), F.var_samp(col).alias('var')).first()
            
            mean_shift = 0.0
            if ref_stats['mean'] is not None and tgt_stats['mean'] is not None:
                mean_shift = (tgt_stats['mean'] - ref_stats['mean']) / (abs(ref_stats['mean']) + 1e-9)
                
            total_drift += abs(mean_shift)
            
            metrics.append({
                "feature": col,
                "mean_shift": f"{mean_shift*100:+.1f}%",
                "var_shift": f"{(tgt_stats['var'] or 0.0) - (ref_stats['var'] or 0.0):+.1f}",
                "null_shift": "0.0%" 
            })
            
        final_score = total_drift / max(1, len(numeric_cols))
        return final_score, metrics

    finally:
        spark.stop()
