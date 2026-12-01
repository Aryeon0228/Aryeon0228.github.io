using UnityEngine;
using UnityEditor;
using System;
using System.IO;
public static class PenumbraValidation {
 [Serializable] class Expected { public float[] values; }
 [Serializable] class Report { public string unity; public string graphics; public int samples; public float maxError; public float tolerance; public bool passed; }
 public static void Run() {
  try {
   AssetDatabase.Refresh();
   var shader=AssetDatabase.LoadAssetAtPath<ComputeShader>("Assets/PenumbraValidation.compute");
   if(shader==null || !SystemInfo.supportsComputeShaders)throw new Exception("Compute shader unavailable");
   int kernel=shader.FindKernel("CSMain");
   using(var buffer=new ComputeBuffer(5,16)) {
    shader.SetBuffer(kernel,"Result",buffer);shader.Dispatch(kernel,5,1,1);
    var output=new Vector4[5];buffer.GetData(output);
    var expected=JsonUtility.FromJson<Expected>(File.ReadAllText("Assets/expected.json"));
    float max=0;for(int i=0;i<5;i++)for(int j=0;j<4;j++){float actual=output[i][j];if(float.IsNaN(actual)||float.IsInfinity(actual))throw new Exception("Nonfinite output");max=Math.Max(max,Math.Abs(actual-expected.values[i*4+j]));}
    var report=new Report{unity=Application.unityVersion,graphics=SystemInfo.graphicsDeviceType.ToString(),samples=20,maxError=max,tolerance=.0001f,passed=max<.0001f};
    File.WriteAllText("validation-result.json",JsonUtility.ToJson(report,true));
    if(!report.passed)throw new Exception("GPU reference mismatch");
   }
   EditorApplication.Exit(0);
  }catch(Exception e){Debug.LogException(e);EditorApplication.Exit(1);}
 }
}
